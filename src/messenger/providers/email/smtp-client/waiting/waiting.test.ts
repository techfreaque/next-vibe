/**
 * A stand-in mail server on a real socket refuses with 451 and then accepts.
 * App mail has to arrive exactly once, whoever sends it and however often two
 * servers run the job.
 */
import { createServer, type Socket } from "node:net";

import { afterAll, beforeAll, beforeEach, expect, it, spyOn } from "bun:test";
import { and, eq, inArray, isNotNull, like } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { messengerAccounts } from "@/messenger/accounts/db";
import {
  CampaignType,
  MessageChannel,
  MessengerAccountStatus,
  MessengerProvider,
} from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";
import {
  PLATFORM_SENDER,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

import { EmailSecurityType } from "../../enum";
import * as mailSink from "../../mail-sink";
import { EmailSendingRepository } from "../email-sending/repository";
import { claimSendOnce } from "../send-once";
import * as sendPace from "../send-pace";
import { waitingPause, sendDueMails } from "./repository";
import { submitWaiting } from "./submit";

const logger = createEndpointLogger(false, defaultLocale);
const domain = `waiting-${crypto.randomUUID()}.example.com`;
const user = {
  id: "00000000-0000-0000-0000-000000000001",
  leadId: "00000000-0000-0000-0000-000000000001",
  isPublic: false,
  roles: [],
} satisfies Parameters<typeof submitWaiting>[1];

/** What the server answers to the next mails: a refusal, or a lost connection. */
let answers: ("451" | "550" | "drop")[] = [];
let accepted: string[] = [];
const sockets = new Set<Socket>();

const server = createServer((socket) => {
  sockets.add(socket);
  socket.on("error", () => undefined);
  socket.on("close", () => sockets.delete(socket));
  let data: string | undefined;
  let buffer = "";
  const say = (line: string): boolean => socket.write(`${line}\r\n`);
  say("220 stand-in");
  socket.on("data", (chunk) => {
    buffer += chunk.toString("utf8");
    let end = buffer.indexOf("\r\n");
    while (end >= 0) {
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      end = buffer.indexOf("\r\n");
      if (data !== undefined) {
        if (line !== ".") {
          data += `${line}\n`;
          continue;
        }
        const answer = answers.shift();
        if (answer === "451") {
          say('451 4.7.1 Ratelimit "mailcow" exceeded');
        } else if (answer === "550") {
          say("550 5.7.1 refused");
        } else {
          accepted.push(data);
          if (answer === "drop") {
            socket.destroy();
          } else {
            say("250 2.0.0 Ok: queued as 4dG6q76kLJz1234");
          }
        }
        data = undefined;
      } else if (/^(EHLO|HELO)/u.test(line)) {
        say("250-stand-in");
        say("250 AUTH PLAIN");
      } else if (line.startsWith("AUTH")) {
        say("235 ok");
      } else if (line === "DATA") {
        data = "";
        say("354 go");
      } else if (line === "QUIT") {
        say("221 bye");
      } else {
        say("250 ok");
      }
    }
  });
});

const sink = spyOn(mailSink, "isMailSinkActive").mockReturnValue(false);
const accounts: string[] = [];

const mine = like(emails.recipientEmail, `%@${domain}`);
const rows = (): Promise<(typeof emails.$inferSelect)[]> =>
  db.select().from(emails).where(mine);
const makeDue = (): Promise<unknown> =>
  db
    .update(emails)
    .set({ nextAttemptAt: new Date(Date.now() - 1_000) })
    .where(and(mine, isNotNull(emails.nextAttemptAt)));
const work = (): Promise<void> =>
  sendDueMails(
    (mail) => submitWaiting(mail, user, logger),
    logger,
    new AbortController().signal,
  );

type Mail = Parameters<typeof EmailSendingRepository.sendEmail>[0];
const send = (
  to: string,
  extra: Partial<Pick<Mail, "validUntil" | "onceKey" | "attachments">> & {
    templateId: string;
  },
): ReturnType<typeof EmailSendingRepository.sendEmail> =>
  EmailSendingRepository.sendEmail(
    {
      html: `<p>${extra.templateId}</p>`,
      subject: extra.templateId,
      toEmail: `${to}@${domain}`,
      toName: "",
      locale: defaultLocale,
      campaignType: CampaignType.SYSTEM,
      singleAttempt: { fromEmail: PLATFORM_SENDER },
      ...extra,
    },
    logger,
    defaultLocale,
  );

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const [account] = await db
    .insert(messengerAccounts)
    .values({
      name: `waiting-${crypto.randomUUID()}`,
      channel: MessageChannel.EMAIL,
      provider: MessengerProvider.SMTP,
      status: MessengerAccountStatus.ACTIVE,
      smtpHost: "127.0.0.1",
      smtpPort: port,
      smtpSecurityType: EmailSecurityType.NONE,
      smtpUsername: domain,
      smtpPassword: "local",
      smtpFromEmail: PLATFORM_SENDER,
      campaignTypes: [CampaignType.SYSTEM, CampaignType.NEWSLETTER],
      priority: 1_000,
    })
    .returning({ id: messengerAccounts.id });
  accounts.push(account?.id ?? "");
});

beforeEach(async () => {
  answers = [];
  accepted = [];
  await db.delete(emails).where(mine);
});

afterAll(async () => {
  sink.mockRestore();
  await db.delete(emails).where(mine);
  await db
    .delete(messengerAccounts)
    .where(inArray(messengerAccounts.id, accounts));
  for (const socket of sockets) {
    socket.destroy();
  }
  server.close();
});

it("delivers receipt, code, ticket reply and staff mail once after a 451, with two workers", async () => {
  answers = ["451", "451", "451", "451"];
  const receipt = await send("receipt", {
    templateId: "receipt",
    attachments: [
      {
        filename: "receipt.pdf",
        content: Buffer.from("PDF"),
        contentType: "application/pdf",
      },
    ],
  });
  const code = await send("code", {
    templateId: "code",
    validUntil: new Date(Date.now() + 30 * 60_000),
  });
  const reply = await sendViaPlatformMailer(
    {
      templateId: "ticket-reply",
      to: `ticket@${domain}`,
      subject: "ticket-reply",
      text: "Here it is.",
      reply: { messageId: "<parent@example.com>", references: [] },
    },
    logger,
    defaultLocale,
  );
  const staff = await sendViaPlatformMailer(
    {
      templateId: "staff",
      to: `staff@${domain}`,
      subject: "staff",
      text: "A new message.",
    },
    logger,
    defaultLocale,
  );
  expect(receipt).toMatchObject({
    success: true,
    data: { result: { waiting: true } },
  });
  expect(code.success).toBe(true);
  expect(reply).toMatchObject({ ok: true, waiting: true });
  expect(staff).toMatchObject({ ok: true, waiting: true });
  expect(accepted).toEqual([]);

  // Not due yet.
  await work();
  expect(accepted).toEqual([]);

  await makeDue();
  await Promise.all([work(), work()]);
  await makeDue();
  await Promise.all([work(), work()]);
  expect(accepted).toHaveLength(4);
  for (const subject of ["receipt", "code", "ticket-reply", "staff"]) {
    expect(
      accepted.filter((mail) => mail.includes(`Subject: ${subject}\n`)),
    ).toHaveLength(1);
  }
  const stored = await rows();
  expect(stored).toHaveLength(4);
  for (const row of stored) {
    expect(row).toMatchObject({
      status: MessageStatus.SENT,
      waitingMail: null,
      nextAttemptAt: null,
      bodyHtml: null,
    });
  }
  // The caller was told the Message-ID the mail really carries.
  expect(
    accepted.find((mail) => mail.includes("Subject: ticket-reply\n")),
  ).toContain(reply.messageId ?? "missing");
  expect(
    accepted.find((mail) => mail.includes("Subject: ticket-reply\n")),
  ).toContain("In-Reply-To: <parent@example.com>");
  expect(accepted.find((mail) => mail.includes("receipt.pdf"))).toContain(
    Buffer.from("PDF").toString("base64"),
  );
}, 60_000);

it("one due mail reaches the server once when ten workers start together", async () => {
  answers = ["451"];
  await send("race", { templateId: "race" });
  await makeDue();
  await Promise.all(Array.from({ length: 10 }, () => work()));
  expect(accepted).toHaveLength(1);
}, 60_000);

it("keeps the same mail on the row when it is claimed twice, and sends one", async () => {
  // The lease ran out while the first worker was still sending.
  answers = ["451"];
  await send("lease", { templateId: "lease" });
  const [row] = await rows();
  const mail = row?.waitingMail ?? expect.unreachable("nothing waits");
  const claimed = { id: row?.id ?? "", kind: "lease", attempts: 0, mail };
  const both = await Promise.all([
    submitWaiting(claimed, user, logger),
    submitWaiting(claimed, user, logger),
  ]);
  expect(both).toEqual([{ state: "done" }, { state: "done" }]);
  expect(accepted).toHaveLength(1);
}, 60_000);

it("does not repeat a mail whose answer got lost, and reports its kind only", async () => {
  answers = ["451", "drop"];
  await send("lost", { templateId: "lost-answer" });
  await makeDue();
  const report = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    await work();
    await makeDue();
    await work();
    expect(accepted).toHaveLength(1);
    const lost = report.mock.calls.filter(([message]) =>
      String(message).startsWith("Waiting mail may not have arrived"),
    );
    expect(lost).toHaveLength(1);
    expect(JSON.stringify(lost)).toContain("lost-answer");
    expect(JSON.stringify(lost)).not.toContain(domain);
  } finally {
    report.mockRestore();
  }
  expect(await rows()).toMatchObject([
    { status: MessageStatus.FAILED, waitingMail: null },
  ]);
}, 60_000);

it("closes a mail whose process ended while it was sending", async () => {
  answers = ["451"];
  await send("crash", { templateId: "crash" });
  await db
    .update(emails)
    .set({
      messageId: "<crash@example.com>",
      nextAttemptAt: new Date(Date.now() - 1_000),
      updatedAt: new Date(Date.now() - 11 * 60_000),
    })
    .where(mine);
  const report = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    await work();
    expect(report).toHaveBeenCalledTimes(1);
  } finally {
    report.mockRestore();
  }
  expect(accepted).toEqual([]);
  expect(await rows()).toMatchObject([{ status: MessageStatus.FAILED }]);
}, 60_000);

it("does not repeat a final refusal, neither at once nor after waiting", async () => {
  answers = ["550"];
  expect((await send("no", { templateId: "no" })).success).toBe(false);
  expect(await rows()).toEqual([]);

  answers = ["451", "550"];
  expect((await send("later-no", { templateId: "later-no" })).success).toBe(
    true,
  );
  await makeDue();
  await work();
  await makeDue();
  await work();
  expect(accepted).toEqual([]);
  expect(await rows()).toMatchObject([
    { status: MessageStatus.FAILED, waitingMail: null },
  ]);
}, 60_000);

it("never sends an expired code or one a newer code replaced", async () => {
  answers = ["451", "451"];
  const validUntil = new Date(Date.now() + 30 * 60_000);
  await send("old", { templateId: "code", validUntil });
  const [old] = await rows();
  await send("old", { templateId: "code", validUntil });
  expect(
    (await rows()).find(({ id }) => id === old?.id)?.waitingMail,
  ).toBeNull();

  const [waiting] = (await rows()).filter(({ waitingMail }) => waitingMail);
  const mail = waiting?.waitingMail ?? expect.unreachable("nothing waits");
  await db
    .update(emails)
    .set({
      nextAttemptAt: new Date(Date.now() - 1_000),
      waitingMail: { ...mail, validUntil: new Date().toISOString() },
    })
    .where(eq(emails.id, waiting?.id ?? ""));
  const report = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    await work();
    expect(report).toHaveBeenCalledWith(
      "App mail was not sent in time",
      expect.objectContaining({ kind: "code" }),
    );
  } finally {
    report.mockRestore();
  }
  expect(accepted).toEqual([]);
}, 60_000);

it("reports a mail that waits too long once and goes on trying", async () => {
  answers = ["451", "451", "451"];
  await send("long", { templateId: "long" });
  const [row] = await rows();
  const mail = row?.waitingMail ?? expect.unreachable("nothing waits");
  await db
    .update(emails)
    .set({
      waitingMail: {
        ...mail,
        since: new Date(Date.now() - 31 * 60_000).toISOString(),
      },
    })
    .where(mine);
  const report = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    await makeDue();
    await work();
    await makeDue();
    await work();
    const overdue = report.mock.calls.filter(
      ([message]) => message === "App mail still waits for the mail server",
    );
    expect(overdue).toHaveLength(1);
    expect(JSON.stringify(overdue)).toContain('"kind":"long"');
    expect(JSON.stringify(overdue)).not.toContain(domain);
  } finally {
    report.mockRestore();
  }
  await makeDue();
  await work();
  expect(accepted).toHaveLength(1);
}, 60_000);

it("keeps a mail our own pace refuses, and sends a keyed mail once", async () => {
  const pace = spyOn(sendPace, "awaitSendSlot").mockResolvedValue({
    allowed: false,
    group: { key: "test", spacingMs: 1_000 },
    retryAfterMs: 33_000,
  });
  const onceKey = `waiting:${domain}`;
  try {
    const both = await Promise.all([
      send("staff", { templateId: "staff", onceKey }),
      send("staff", { templateId: "staff", onceKey }),
    ]);
    expect(both.map(({ success }) => success)).toEqual([true, true]);
  } finally {
    pace.mockRestore();
  }
  const [row] = await rows();
  expect(row?.nextAttemptAt?.getTime()).toBeLessThan(Date.now() + 34_000);
  expect(
    await claimSendOnce(
      onceKey,
      row ?? expect.unreachable("nothing waits"),
      logger,
    ),
  ).toMatchObject({ state: "closed" });
  await makeDue();
  await work();
  expect((await send("staff", { templateId: "staff", onceKey })).success).toBe(
    true,
  );
  expect(accepted).toHaveLength(1);
}, 60_000);

it("leaves bulk mail with its caller", async () => {
  answers = ["451"];
  const result = await EmailSendingRepository.sendEmail(
    {
      html: "<p>News</p>",
      subject: "News",
      templateId: "news",
      toEmail: `news@${domain}`,
      toName: "",
      locale: defaultLocale,
      campaignType: CampaignType.NEWSLETTER,
      singleAttempt: { fromEmail: PLATFORM_SENDER },
      selectionCriteriaOverride: {
        campaignType: CampaignType.NEWSLETTER,
        emailJourneyVariant: null,
        emailCampaignStage: null,
      },
    },
    logger,
    defaultLocale,
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
  });
  expect(await rows()).toEqual([]);
}, 60_000);

it("pauses 1, 2, 4, then 5 minutes, or as long as the pace says", () => {
  expect([0, 1, 2, 3, 9].map((attempt) => waitingPause(attempt, 0))).toEqual([
    60_000, 120_000, 240_000, 300_000, 300_000,
  ]);
  expect(waitingPause(4, 12_000)).toBe(12_000);
});
