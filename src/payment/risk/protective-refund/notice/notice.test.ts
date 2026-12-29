import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeEach, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { TicketAuthorType } from "@/contact/tickets/enum";
import { MessageStatus } from "@/messenger/messages/enum";
import type { sendViaPlatformMailer as SendViaPlatformMailer } from "@/messenger/system-mailbox/platform-send";

import { DisputeStatus } from "../../../enum";
import { NoticeAction, NoticeProblem } from "./enum";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
let deferred = false;
let sends = 0;
const sentLocales: CountryLanguage[] = [];
void mock.module("../../../refund/ops-mail", () => ({
  sendReversalOpsMail: (): Promise<void> => Promise.resolve(),
}));
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "billing@example.test",
  isProductionMailer: (): boolean => false,
  sendViaPlatformMailer: ((_, __, locale) => {
    if (!deferred) {
      sends++;
      sentLocales.push(locale);
    }
    return Promise.resolve(
      deferred
        ? { ok: false, detail: "next slot in 33 s", deferred: true }
        : { ok: true, detail: "sent" },
    );
  }) satisfies typeof SendViaPlatformMailer,
}));

const logger = createEndpointLogger(false, "en-GB");
const { t } = scopedTranslation.scopedT("en-GB");
const owner = crypto.randomUUID();
let schemaReady = false;

beforeEach(async () => {
  deferred = false;
  sends = 0;
  sentLocales.length = 0;
  if (!schemaReady) {
    await pg.exec(`
      SET TIME ZONE 'UTC';
      CREATE TABLE users (id uuid PRIMARY KEY, email text, locale text);
      CREATE TABLE contact (id uuid PRIMARY KEY, user_id uuid);
      CREATE TABLE contact_ticket_messages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contact_id uuid,
        author_type text, body text, created_at timestamp
      );
      CREATE TABLE api_unlock_verifications (
        user_id uuid, appeal_message text, created_at timestamp
      );
      CREATE TABLE payment_protective_refund_cases (
        id uuid PRIMARY KEY, user_id uuid, created_at timestamptz DEFAULT now(),
        mail_claimed_at timestamptz, mail_sent_at timestamptz, completed_at timestamptz
      );
      CREATE TABLE payment_protective_refund_payments (
        payment_transaction_id uuid PRIMARY KEY, case_id uuid, status text,
        confirmed_amount_minor bigint, confirmed_currency text
      );
      CREATE TABLE payment_protective_refund_memberships (id uuid, case_id uuid, status text);
      CREATE TABLE payment_disputes (id uuid, transaction_id uuid, status text);
      CREATE TABLE payment_transactions (id uuid PRIMARY KEY, status text, provider text);
      CREATE TABLE emails (id uuid DEFAULT gen_random_uuid(), recipient_email text, status text, message_id text, created_at timestamp);
      INSERT INTO users VALUES ('${owner}', 'Buyer@example.test', 'en-GB');
    `);
    schemaReady = true;
  }
  await pg.exec(`
    DELETE FROM payment_protective_refund_cases; DELETE FROM payment_protective_refund_payments;
    DELETE FROM payment_protective_refund_memberships; DELETE FROM payment_disputes; DELETE FROM emails;
    DELETE FROM contact_ticket_messages; DELETE FROM contact;
  `);
});
afterAll(async () => pg.close());

const ago = (minutes: number): string =>
  `now() - interval '${String(minutes)} minutes'`;

async function addCase(options: {
  created?: string;
  completed?: string;
  claimed?: string;
  sent?: string;
  payments?: string[];
}): Promise<{ id: string; payments: string[] }> {
  const id = crypto.randomUUID();
  const payments: string[] = [];
  await pg.exec(`
    INSERT INTO payment_protective_refund_cases VALUES ('${id}', '${owner}', ${options.created ?? ago(3000)},
      ${options.claimed ?? "null"}, ${options.sent ?? "null"}, ${options.completed ?? "null"});
    INSERT INTO payment_protective_refund_memberships VALUES (gen_random_uuid(), '${id}', 'canceled');
  `);
  for (const status of options.payments ?? ["refunded"]) {
    const payment = crypto.randomUUID();
    payments.push(payment);
    await pg.exec(
      `INSERT INTO payment_protective_refund_payments VALUES ('${payment}', '${id}', '${status}', ${status === "refunded" ? "900, 'EUR'" : "null, null"});`,
    );
  }
  return { id, payments };
}
const addMail = async (
  status: string,
  at: string,
  messageId = "<auto@example.test>",
): Promise<void> => {
  await pg.exec(
    `INSERT INTO emails (recipient_email, status, message_id, created_at) VALUES ('buyer@example.test', '${status}', '${messageId}', ${at});`,
  );
};
const reasons = async (): Promise<Record<string, string>> => {
  const { listNoticeProblems } = await import("./problems");
  return Object.fromEntries(
    (await listNoticeProblems()).map(({ caseId, reason }) => [caseId, reason]),
  );
};

it("names every refunded customer without a working notice, and nobody else", async () => {
  const bounced = await addCase({
    completed: ago(2001),
    claimed: ago(2000),
    sent: ago(2000),
  });
  await addMail(MessageStatus.BOUNCED, ago(2000));
  const delivered = await addCase({
    completed: ago(1001),
    claimed: ago(1000),
    sent: ago(1000),
  });
  await addMail(MessageStatus.SENT, ago(1000));
  const abandoned = await addCase({ completed: ago(60), claimed: ago(60) });
  const running = await addCase({ completed: ago(1), claimed: ago(1) });
  const notSent = await addCase({ completed: ago(500) });
  const waitingForTheNextRun = await addCase({ completed: ago(20) });
  const unfinished = await addCase({ payments: ["refunded", "failed"] });
  const fresh = await addCase({
    created: ago(60),
    payments: ["refunded", "unsupported"],
  });
  const nothingRefunded = await addCase({ payments: ["failed"] });

  expect(await reasons()).toEqual({
    [bounced.id]: NoticeProblem.BOUNCED,
    [abandoned.id]: NoticeProblem.ABANDONED,
    [notSent.id]: NoticeProblem.NOT_SENT,
    [unfinished.id]: NoticeProblem.UNFINISHED,
  });
  for (const { id } of [
    delivered,
    running,
    waitingForTheNextRun,
    fresh,
    nothingRefunded,
  ]) {
    expect(await reasons()).not.toHaveProperty(id);
  }
});

it("finishes a case once the card issuer returned the last payment, without a mail", async () => {
  const { completeFinishedCases } = await import("../settlement");
  const { sendDeferredProtectiveRefundNotices } = await import("../send-mail");
  const lost = await addCase({ payments: ["refunded", "failed"] });
  const contested = await addCase({ payments: ["refunded", "failed"] });
  const inFlight = await addCase({ payments: ["refunded", "ambiguous"] });
  for (const [entry, status] of [
    [lost, DisputeStatus.LOST],
    [contested, DisputeStatus.NEEDS_RESPONSE],
    [inFlight, DisputeStatus.LOST],
  ] as const) {
    await pg.exec(
      `INSERT INTO payment_disputes VALUES (gen_random_uuid(), '${entry.payments[1] ?? ""}', '${status}');`,
    );
  }
  expect(await completeFinishedCases()).toBe(1);
  const done = await pg.query<{ id: string }>(
    "SELECT id FROM payment_protective_refund_cases WHERE completed_at IS NOT NULL",
  );
  expect(done.rows).toEqual([{ id: lost.id }]);
  // The standard text would claim that we refunded every payment.
  expect(await sendDeferredProtectiveRefundNotices(20, logger)).toBe(0);
  expect(sends).toBe(0);
});

it("records a hand-sent mail only when it reached this customer, and reopens when it bounces", async () => {
  const { RefundNoticeRepository } = await import("./repository");
  const { id } = await addCase({
    completed: ago(2001),
    claimed: ago(2000),
    sent: ago(2000),
  });
  await addMail(MessageStatus.BOUNCED, ago(2000));
  const record = (
    messageId?: string,
  ): ReturnType<typeof RefundNoticeRepository.settle> =>
    RefundNoticeRepository.settle(
      { caseId: id, action: NoticeAction.RECORD, messageId },
      logger,
      t,
    );
  expect(await record()).toMatchObject({ success: false });
  expect(await record("<auto@example.test>")).toMatchObject({ success: false });
  expect(await record("<unknown@example.test>")).toMatchObject({
    success: false,
  });
  await addMail(MessageStatus.SENT, ago(5), "<hand@example.test>");
  expect(await record("hand@example.test")).toMatchObject({
    success: true,
    data: { settled: true },
  });
  expect(await reasons()).toEqual({});
  expect(await record("hand@example.test")).toMatchObject({ success: false });

  await pg.exec(
    `UPDATE emails SET status = '${MessageStatus.BOUNCED}' WHERE message_id = '<hand@example.test>'`,
  );
  expect(await reasons()).toEqual({ [id]: NoticeProblem.BOUNCED });
});

it("resends the standard notice once, never over a delivered one or a mixed case", async () => {
  const { RefundNoticeRepository } = await import("./repository");
  const ticketId = crypto.randomUUID();
  await pg.query("INSERT INTO contact (id, user_id) VALUES ($1, $2)", [
    ticketId,
    owner,
  ]);
  await pg.query(
    "INSERT INTO contact_ticket_messages (contact_id, author_type, body, created_at) VALUES ($1, $2, $3, now())",
    [
      ticketId,
      TicketAuthorType.USER,
      "No puedo iniciar sesión y necesito ayuda para recuperar el acceso a mi cuenta.",
    ],
  );
  const resend = (
    caseId: string,
  ): ReturnType<typeof RefundNoticeRepository.settle> =>
    RefundNoticeRepository.settle(
      { caseId, action: NoticeAction.RESEND, messageId: undefined },
      logger,
      t,
    );
  const bounced = await addCase({
    completed: ago(2001),
    claimed: ago(2000),
    sent: ago(2000),
  });
  await addMail(MessageStatus.BOUNCED, ago(2000));
  const results = await Promise.all([resend(bounced.id), resend(bounced.id)]);
  expect(results.filter(({ success }) => success)).toHaveLength(1);
  expect(sends).toBe(1);
  expect(sentLocales).toEqual(["es-ES"]);

  const reachedRelay = await addCase({
    completed: ago(301),
    claimed: ago(300),
  });
  await addMail(MessageStatus.SENT, ago(300));
  expect(await resend(reachedRelay.id)).toMatchObject({ success: false });
  const mixed = await addCase({
    completed: ago(500),
    payments: ["refunded", "failed"],
  });
  expect(await resend(mixed.id)).toMatchObject({ success: false });
  expect(sends).toBe(1);

  const held = await addCase({ completed: ago(600) });
  deferred = true;
  expect(await resend(held.id)).toMatchObject({
    success: true,
    data: { settled: false },
  });
});

it("shows a known notice problem to administrators and hides it from other users", async () => {
  const { RefundNoticeRecordRepository } = await import("./[id]/repository");
  const item = await addCase({ completed: ago(500) });
  const hidden = await RefundNoticeRecordRepository.get(item.id, [UserRole.CUSTOMER], logger, t);
  expect(hidden).toMatchObject({ success: false, errorType: { errorCode: 404 } });
  const record = await RefundNoticeRecordRepository.get(item.id, [UserRole.ADMIN], logger, t);
  expect(record).toMatchObject({ success: true, data: { caseId: item.id, reason: NoticeProblem.NOT_SENT } });
});
