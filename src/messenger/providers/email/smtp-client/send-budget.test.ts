/**
 * Four accounts with their own hourly limits shared one mail login. Newsletter
 * and journey mails used up what the server takes from that login, and a
 * reader's confirmation was refused with them (31 December 2026).
 */
import { afterAll, beforeAll, beforeEach, expect, it, spyOn } from "bun:test";
import { inArray, like } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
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

import * as mailSink from "../mail-sink";
import { scopedTranslation } from "./i18n";
import { SmtpRepository } from "./repository";
import {
  appRoom,
  asksForPause,
  bulkPerHour,
  bulkRoom,
  type MailKind,
} from "./send-budget";
import { SmtpSendingRepository } from "./sending/repository";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const run = crypto.randomUUID();
const accounts: string[] = [];
let submitted = 0;
let refuseWith: number | undefined;

const transport = createTransport<SMTPTransport.SentMessageInfo>({
  name: "limited",
  version: "1",
  send: (mail, done): void => {
    const to = String(mail.data.to);
    const receipt: SMTPTransport.SentMessageInfo = {
      messageId: `<${crypto.randomUUID()}@example.com>`,
      envelope: { from: "sender@example.com", to: [to] },
      accepted: [to],
      rejected: [],
      pending: [],
      response: "250 2.0.0 Ok: queued as 4dG6q76kLJz1234",
      envelopeTime: 0,
      messageTime: 0,
      messageSize: 0,
    };
    if (refuseWith) {
      const response = `${refuseWith} 4.7.1 Ratelimit exceeded`;
      done(
        Object.assign(new Error(`Message failed: ${response}`), {
          code: "EMESSAGE",
          command: "DATA",
          responseCode: refuseWith,
          response,
        }),
        receipt,
      );
      return;
    }
    submitted++;
    done(null, receipt);
  },
});
const sinkSpy = spyOn(mailSink, "createMailSinkTransport").mockImplementation(
  () => transport,
);

async function send(kind: MailKind, account = 0): Promise<boolean> {
  const result = await SmtpSendingRepository.sendEmail(
    {
      to: `${crypto.randomUUID()}@budget-${run}.example.com`,
      subject: kind,
      html: "<p>Mail</p>",
      senderName: "Test",
      carriesCode: kind === "code",
      requiredAccountId: accounts[account],
      unsubscribeUrl:
        kind === "bulk" ? "https://example.com/unsubscribe" : undefined,
      selectionCriteria: {
        campaignType: CampaignType.SYSTEM,
        emailJourneyVariant: null,
        emailCampaignStage: null,
      },
    },
    logger,
    t,
  );
  expect(result.success || SmtpRepository.isDeferredFailure(result)).toBe(true);
  return result.success;
}

async function sendMany(kind: MailKind, times: number): Promise<number> {
  let sent = 0;
  for (let index = 0; index < times; index++) {
    sent += (await send(kind, index % 2)) ? 1 : 0;
  }
  return sent;
}

beforeAll(async () => {
  for (const limit of [10, 1000]) {
    const [account] = await db
      .insert(messengerAccounts)
      .values({
        name: `budget-${limit}-${run}`,
        channel: MessageChannel.EMAIL,
        provider: MessengerProvider.SMTP,
        status: MessengerAccountStatus.ACTIVE,
        smtpHost: "mail.example.com",
        smtpUsername: limit === 10 ? `Login-${run}` : `login-${run}`,
        smtpFromEmail: "sender@example.com",
        smtpRateLimitPerHour: limit,
      })
      .returning({ id: messengerAccounts.id });
    accounts.push(account?.id ?? "");
  }
});

beforeEach(() => {
  submitted = 0;
  refuseWith = undefined;
  globalThis.__vibeSendBudgetLocal?.clear();
});

afterAll(async () => {
  sinkSpy.mockRestore();
  await db
    .delete(emails)
    .where(like(emails.recipientEmail, `%@budget-${run}.example.com`));
  await db
    .delete(messengerAccounts)
    .where(inArray(messengerAccounts.id, accounts));
});

it("leaves app mail its reserve and gives way when app mail needs more", () => {
  expect(bulkPerHour(500)).toBe(300);
  const sent = { app: 0, bulk: 0, paused: false };
  expect(bulkRoom(500, sent)).toBe(300);
  expect(bulkRoom(500, { ...sent, app: 200, bulk: 100 })).toBe(150);
  expect(bulkRoom(500, { ...sent, app: 300, bulk: 100 })).toBe(50);
  expect(bulkRoom(500, { ...sent, app: 366, bulk: 100 })).toBe(0);
  expect(bulkRoom(500, { ...sent, app: 366, bulk: 200 })).toBe(0);
  expect(bulkRoom(500, { ...sent, paused: true })).toBe(0);
});

it("keeps the last tenth of the hour for codes", () => {
  const sent = { app: 366, bulk: 34, paused: false };
  expect(appRoom(500, sent)).toBe(50);
  expect(appRoom(500, { ...sent, paused: true })).toBe(50);
  expect(appRoom(500, { ...sent, app: 416 })).toBe(0);
});

it("pauses for a busy server, not for a mailbox that is full", () => {
  expect([421, 451].every(asksForPause)).toBe(true);
  expect([450, 452, 550].some(asksForPause)).toBe(false);
});

it("counts all accounts of a login together, by the lowest limit", async () => {
  expect(await sendMany("bulk", 12)).toBe(6);
  expect(submitted).toBe(6);
});

it("lets app mail take the place of bulk mail, but not of codes", async () => {
  expect(await sendMany("app", 8)).toBe(8);
  expect(await sendMany("bulk", 3)).toBe(1);
  expect(await sendMany("app", 5)).toBe(0);
  expect(await sendMany("code", 5)).toBe(5);
});

it("stops bulk mail on every account after a 451, and app mail goes on", async () => {
  refuseWith = 451;
  expect(await send("bulk", 0)).toBe(false);
  refuseWith = undefined;
  expect(await sendMany("bulk", 4)).toBe(0);
  expect(submitted).toBe(0);
  expect(await sendMany("app", 2)).toBe(2);
});

it("does not count a mail the server refused", async () => {
  refuseWith = 450;
  expect(await sendMany("bulk", 5)).toBe(0);
  refuseWith = undefined;
  expect(await sendMany("bulk", 12)).toBe(6);
});
