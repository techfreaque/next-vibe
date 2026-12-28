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
  MessageChannel,
  MessengerAccountStatus,
  MessengerProvider,
} from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";

import * as mailSink from "../mail-sink";
import { scopedTranslation } from "./i18n";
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
  onceKey: string,
): ReturnType<typeof SmtpSendingRepository.sendEmail> {
  return SmtpSendingRepository.sendEmail(
    {
      to: recipient,
      subject: "Once",
      html: "<p>Once</p>",
      senderName: "Test",
      requiredAccountId: accountId,
      onceKey,
      selectionCriteria: {
        campaignType: CampaignType.NOTIFICATION,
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

it("sends again after the server refused the mail", async () => {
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
  expect((await send("b")).success).toBe(false);
  expect(await rows()).toEqual([]);
  expect((await send("b")).success).toBe(true);
  expect(submitted).toBe(2);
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
