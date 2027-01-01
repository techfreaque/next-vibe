import { afterAll, beforeAll, beforeEach, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTransport } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

import { messengerAccounts } from "@/messenger/accounts/db";
import {
  CampaignType,
  type CampaignTypeValue,
  MessageChannel,
  MessengerAccountStatus,
  MessengerProvider,
} from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";

import { paymentInvoices } from "@/payment/db";
import {
  documentMail,
  findInvoiceMailGaps,
  recordRecurringMailIntent,
  reportInvoiceMailGaps,
} from "@/payment/document-delivery/mail-state";
import { InvoiceStatus } from "@/payment/enum";

import * as mailSink from "../mail-sink";
import { scopedTranslation } from "./i18n";
import { beginRecoverableSubmission, type RecoverableMail } from "./send-once";
import { SmtpSendingRepository } from "./sending/repository";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const recipient = `once-${crypto.randomUUID()}@example.com`;
let accountId = "";
let submissions: (() => Promise<void>)[] = [];
let submitted = 0;

const transport = createTransport<SMTPTransport.SentMessageInfo>({
  name: "counting",
  version: "1",
  send: (...[, done]): void => {
    submitted++;
    const receipt: SMTPTransport.SentMessageInfo = {
      messageId: `<${submitted}@example.com>`,
      envelope: { from: "sender@example.com", to: [recipient] },
      accepted: [recipient],
      rejected: [],
      pending: [],
      response: "250 2.0.0 Ok: queued as 4dG6q76kLJz1234",
      envelopeTime: 0,
      messageTime: 0,
      messageSize: 0,
    };
    void Promise.resolve(submissions.shift()?.()).then(
      () => done(null, receipt),
      (error: Error) => done(error, receipt),
    );
  },
});
const sinkSpy = spyOn(mailSink, "createMailSinkTransport").mockImplementation(
  () => transport,
);

function send(
  onceKey: string | undefined,
  recoverableMail?: RecoverableMail,
  campaignType: typeof CampaignTypeValue = CampaignType.NOTIFICATION,
): ReturnType<typeof SmtpSendingRepository.sendEmail> {
  return SmtpSendingRepository.sendEmail(
    {
      to: recipient,
      subject: "Once",
      html: "<p>Once</p>",
      senderName: "Test",
      requiredAccountId: accountId,
      onceKey,
      recoverableMail,
      selectionCriteria: {
        campaignType,
        emailJourneyVariant: null,
        emailCampaignStage: null,
        country: "GLOBAL",
        language: "en",
      },
    },
    logger,
    t,
  );
}

const rows = () =>
  db
    .select({ id: emails.id, status: emails.status, metadata: emails.metadata })
    .from(emails)
    .where(eq(emails.recipientEmail, recipient));

beforeAll(async () => {
  const [account] = await db
    .insert(messengerAccounts)
    .values({
      name: `once-${crypto.randomUUID()}`,
      channel: MessageChannel.EMAIL,
      provider: MessengerProvider.SMTP,
      status: MessengerAccountStatus.ACTIVE,
      smtpFromEmail: "sender@example.com",
    })
    .returning({ id: messengerAccounts.id });
  accountId = account?.id ?? "";
});

beforeEach(async () => {
  submitted = 0;
  submissions = [];
  await db.delete(emails).where(eq(emails.recipientEmail, recipient));
});

afterAll(async () => {
  sinkSpy.mockRestore();
  await db.delete(emails).where(eq(emails.recipientEmail, recipient));
  await db.delete(messengerAccounts).where(eq(messengerAccounts.id, accountId));
});

it("submits a mail once when two processes send it together, and never again", async () => {
  const together = await Promise.all([send("a"), send("a")]);
  expect(submitted).toBe(1);
  expect(together.some(({ success }) => success)).toBe(true);

  expect((await send("a")).success).toBe(true);
  expect(submitted).toBe(1);
  expect(await rows()).toMatchObject([
    {
      status: MessageStatus.SENT,
      metadata: { smtpRelayQueueId: "4dG6q76kLJz1234" },
    },
  ]);
});

it("lets a bulk job send again after the server refused its mail", async () => {
  submissions = [
    (): Promise<void> =>
      Promise.reject(
        Object.assign(new Error("451 later"), {
          code: "EENVELOPE",
          command: "RCPT TO",
          response: "451 later",
          responseCode: 451,
        }),
      ),
  ];
  const bulk = (): ReturnType<typeof send> =>
    send("b", undefined, CampaignType.NEWSLETTER);
  expect((await bulk()).success).toBe(false);
  expect(await rows()).toEqual([]);
  // The refusal pauses bulk mail for ten minutes.
  globalThis.__vibeSendBudgetLocal?.clear();
  expect((await bulk()).success).toBe(true);
  expect(submitted).toBe(2);
});

it("keeps a refused app mail and never submits it a second time for its caller", async () => {
  submissions = [
    (): Promise<void> =>
      Promise.reject(
        Object.assign(new Error("451 later"), {
          code: "EENVELOPE",
          command: "RCPT TO",
          response: "451 later",
          responseCode: 451,
        }),
      ),
  ];
  expect(await send("kept")).toMatchObject({
    success: true,
    data: { waiting: true },
  });
  expect((await send("kept")).success).toBe(true);
  expect(submitted).toBe(1);
  expect(await rows()).toMatchObject([{ status: MessageStatus.PENDING }]);
  globalThis.__vibeSendBudgetLocal?.clear();
});

it("releases a bulk reservation after an SMTP setup timeout and keeps the timeout phase", async () => {
  const timeout = (): Promise<void> =>
    Promise.reject(
      Object.assign(new Error("TLS handshake timed out"), {
        code: "ETIMEDOUT",
        command: "CONN",
        timeoutType: "UPGRADE_TIMEOUT",
      }),
    );
  submissions = [timeout, timeout];
  const report = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    expect((await send("setup-timeout", undefined, CampaignType.NEWSLETTER)).success).toBe(false);
    expect(submitted).toBe(2);
    expect(await rows()).toEqual([]);
    expect(report).toHaveBeenCalledWith(
      "Error performing email send",
      expect.anything(),
      expect.objectContaining({
        occurrenceEvidence: { smtpTimeoutType: "UPGRADE_TIMEOUT" },
      }),
    );
    expect((await send("setup-timeout", undefined, CampaignType.NEWSLETTER)).success).toBe(true);
    expect((await send("setup-timeout", undefined, CampaignType.NEWSLETTER)).success).toBe(true);
    expect(submitted).toBe(3);
    expect(await rows()).toMatchObject([{ status: MessageStatus.SENT }]);
  } finally {
    report.mockRestore();
  }
});

it("does not repeat a mail whose sending process ended, and reports it once", async () => {
  submissions = [
    (): Promise<void> => Promise.reject(new Error("connection lost")),
  ];
  await send("c");
  const [pending] = await rows();
  expect(pending?.status).toBe(MessageStatus.PENDING);

  const early = await send("c");
  expect(!early.success && early.errorType).toEqual(
    ErrorResponseTypes.TOO_MANY_REQUESTS,
  );

  await db
    .update(emails)
    .set({ createdAt: new Date(Date.now() - 11 * 60 * 1000) })
    .where(eq(emails.id, pending?.id ?? ""));
  const report = spyOn(logger, "error");
  try {
    await send("c");
    await send("c");
    expect(report).toHaveBeenCalledTimes(1);
  } finally {
    report.mockRestore();
  }
  expect(submitted).toBe(1);
  expect(await rows()).toMatchObject([{ status: MessageStatus.FAILED }]);
});

it("reports an interrupted invoice once and submits its prepared mail once", async () => {
  const invoiceId = crypto.randomUUID();
  await db.insert(paymentInvoices).values({
    id: invoiceId,
    providerInvoiceId: `test-${invoiceId}`,
    amount: "20.00",
    currency: "EUR",
    status: InvoiceStatus.OPEN,
  });
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    await recordRecurringMailIntent(db, invoiceId, "INV-20", recipient, null, defaultLocale);
    const [prepared] = await rows();
    const id = prepared?.id ?? "";
    expect(prepared?.status).toBe(MessageStatus.PENDING);
    expect(submitted).toBe(0);
    expect((await findInvoiceMailGaps([invoiceId])).size).toBe(0);

    await db.update(emails).set({
      updatedAt: new Date(Date.now() - 11 * 60 * 1000),
    }).where(eq(emails.id, id));
    expect((await findInvoiceMailGaps([invoiceId])).get(invoiceId)).toEqual({ retryId: id });

    await Promise.all([reportInvoiceMailGaps(logger), reportInvoiceMailGaps(logger)]);
    expect(errors.mock.calls.filter(([message]) =>
      message === "Invoice mail was not confirmed as sent",
    )).toContainEqual(["Invoice mail was not confirmed as sent", { invoiceId }]);

    const mail = documentMail(invoiceId, recipient, defaultLocale, id);
    const attempts = await Promise.all([send(undefined, mail), send(undefined, mail)]);
    expect(attempts.some(({ success }) => success)).toBe(true);
    expect(submitted).toBe(1);
    expect(await rows()).toMatchObject([{ id, status: MessageStatus.SENT }]);
    expect((await findInvoiceMailGaps([invoiceId])).size).toBe(0);
    await reportInvoiceMailGaps(logger);
    expect(errors.mock.calls.filter(([message]) =>
      message === "Invoice mail was not confirmed as sent",
    )).toHaveLength(1);
    expect((await send(undefined, mail)).success).toBe(true);
    expect(submitted).toBe(1);
  } finally {
    errors.mockRestore();
    await db.delete(paymentInvoices).where(eq(paymentInvoices.id, invoiceId));
  }
});

it("does not submit a second copy while the first SMTP result is unknown", async () => {
  const invoiceId = crypto.randomUUID();
  await recordRecurringMailIntent(db, invoiceId, "INV-20", recipient, null, defaultLocale);
  const [prepared] = await rows();
  const id = prepared?.id ?? "";
  expect(await beginRecoverableSubmission(id, "<original@example.com>", false)).toBe(true);
  await db.update(emails).set({
    updatedAt: new Date(Date.now() - 11 * 60 * 1000),
  }).where(eq(emails.id, id));
  expect((await findInvoiceMailGaps([invoiceId])).get(invoiceId)).toEqual({ retryId: null });
  const mail = documentMail(invoiceId, recipient, defaultLocale, id);
  expect((await send(undefined, mail)).success).toBe(false);
  expect(submitted).toBe(0);
});
