import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import { simpleParser } from "mailparser";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, describe, expect, it } from "vitest";

import type { MessengerAccount } from "../accounts/db";
import { emails } from "../messages/db";
import { MessageStatus, MessageType } from "../messages/enum";
import { isMailSinkActive, MAIL_SINK_DIR } from "../providers/email/mail-sink";
import type { SystemMailboxEnvValues } from "./config";
import { systemMailboxReplyReservations } from "./db";
import { scopedTranslation } from "./i18n";
import type { InboxMessageFull } from "./imap-ops";
import { buildReplyHeaders, renderMailContent } from "./mail-content";
import { defaultSystemMailboxDeps, SystemMailboxRepository } from "./repository";
import { reserveReply } from "./reply-guard";
import sendMarkdownDefinition from "./send-markdown/definition";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const now = new Date("2026-12-02T12:00:00Z");
const address = "ops@example.com";
const parent: InboxMessageFull = {
  uid: 42,
  uidValidity: 78,
  messageId: `<${randomUUID()}@example.net>`,
  references: ["<root@example.net>", "<root@example.net>"],
  replyAddress: "reply@example.net",
  to: address,
  from: "Sender <other@example.net>",
  subject: "Re: Article",
  date: now.toISOString(),
  snippet: "Original text",
  unread: true,
  answered: false,
  bodyText: "Original text",
  attachments: [],
};

function useLocalTestMailbox(): void {
  SystemMailboxRepository.deps = {
    ...defaultSystemMailboxDeps,
    env: (): SystemMailboxEnvValues => ({
      THEA_MAIL_ADDRESS: address,
      THEA_MAIL_HOST: "smtp.invalid",
      THEA_MAIL_PASSWORD: "test-placeholder",
      THEA_MAIL_REPORT_TO: "report@example.org",
    }),
    loadRow: (): Promise<MessengerAccount | null> => Promise.resolve(null),
    countSentSince: (): Promise<number> => Promise.resolve(0),
    recordSent: (): Promise<void> => Promise.resolve(),
    readMessage: (config, uid): Promise<InboxMessageFull | null> =>
      Promise.resolve(config.address === address && uid === parent.uid ? parent : null),
    isSharedSuppressed: (): Promise<boolean | null> => Promise.resolve(false),
    hasOutreachOptOut: (): Promise<boolean> => Promise.resolve(false),
    // A production-mode delivery route must still use the Thea transport here.
    isProduction: (): boolean => true,
    now: (): Date => now,
  };
}

async function parseSinkedMessage(
  id: string,
): Promise<Awaited<ReturnType<typeof simpleParser>> | undefined> {
  const files = await readdir(MAIL_SINK_DIR);
  for (const name of files.filter((file) =>
    /-(recipient@example\.org|reply@example\.net)-.+\.eml$/.test(file),
  )) {
    const raw = await readFile(join(MAIL_SINK_DIR, name));
    if (raw.includes(Buffer.from(id))) {
      return await simpleParser(raw);
    }
  }
  return undefined;
}

afterEach(() => {
  SystemMailboxRepository.deps = defaultSystemMailboxDeps;
});

describe("Thea mail content", () => {
  it("renders a clean HTML alternative, tags only eligible links and preserves the plain copy", async () => {
    const body = [
      "## Status",
      "| Month | Total |\n| --- | --- |\n| November | 10 |",
      "[Open](https://unbottled.ai/docs?a=1#where) and https://www.unbottled.ai/go",
      "https://unbottled.ai/prev?UTM_SOURCE=manual and https://unbottled.ai.evil/go",
      "https://unbottled.ai@evil.example/path and https://unbottled.ai/unsubscribe",
      "Contact preferences https://unbottled.ai/contact",
      "Thea",
      "<script>alert(1)</script>\n\n[unsafe](javascript:alert%281%29)",
      "Use `<p>&` and **bold**text.",
      "![Description](https://example.net/tracker.png)",
    ].join("\n\n");
    const result = await renderMailContent(
      { body, tagLinks: true, utmCampaign: "December Batch" },
      "hi@example.net",
      "reply",
      now,
    );
    expect(result.html).toContain("<h2>Status</h2>");
    expect(result.html).toContain("<table>");
    expect(result.html).toContain("a=1&amp;utm_source=outreach");
    expect(result.html).toContain(">unbottled.ai/go</a>");
    expect(result.html).not.toContain("<script>");
    expect(result.html).not.toContain('href="javascript:');
    expect(result.html).not.toContain("<img");
    expect(result.html).toContain("Description");
    expect(result.html).toContain("<code>&lt;p&gt;&amp;</code>");
    expect(result.html).toContain("<strong>bold</strong>text");
    expect(result.text).toContain("utm_campaign=december-batch&utm_content=example.net#where)");
    expect(result.text).toContain("https://unbottled.ai/prev?UTM_SOURCE=manual");
    expect(result.text).toContain("https://unbottled.ai.evil/go");
    expect(result.text).toContain("https://unbottled.ai@evil.example/path");
    expect(result.text.match(/utm_source=outreach/g)).toHaveLength(2);
    const untagged = await renderMailContent(
      { body, tagLinks: false },
      "hi@example.net",
      "reply",
      now,
    );
    expect(untagged.text).toBe(body);
  });

  it("deduplicates thread ancestors and rejects malformed parent headers", () => {
    expect(
      buildReplyHeaders(parent.messageId, [...parent.references, "garbage", parent.messageId]),
    ).toEqual({
      messageId: parent.messageId,
      references: ["<root@example.net>", parent.messageId],
    });
    expect(buildReplyHeaders("<malformed>\nBcc: other@example.net", [])).toBeUndefined();
  });
});

const testAttachment = {
  filename: "delivery.txt",
  content: Buffer.from("The attachment survives SMTP composition."),
  contentType: "text/plain",
};

describe("Thea mail operations", () => {
  it("requires a recipient even when a report address is configured", async () => {
    useLocalTestMailbox();
    const message = {
      subject: "Synthetic report",
      body: "Test",
      tagLinks: false,
    };
    const { requestSchema } = sendMarkdownDefinition.POST;
    expect(requestSchema.safeParse(message).success).toBe(false);
    expect(requestSchema.safeParse({ ...message, to: " " }).success).toBe(
      false,
    );
    expect(
      requestSchema.safeParse({ ...message, to: " recipient@example.org " }),
    ).toMatchObject({
      success: true,
      data: { to: "recipient@example.org" },
    });
    const result = await SystemMailboxRepository.sendMarkdown(
      { ...message, to: " " },
      undefined,
      logger,
      t,
    );
    expect(result.success ? "" : result.message).toBe(
      t("errors.invalidRecipient"),
    );
  });

  it("sinks Markdown mail to the explicit recipient", async () => {
    useLocalTestMailbox();
    expect(isMailSinkActive()).toBe(true);
    const result = await SystemMailboxRepository.sendMarkdown(
      {
        to: "recipient@example.org",
        subject: "Synthetic report",
        body: "## Today\n\n- Shipped",
        attachments: [testAttachment],
        tagLinks: false,
      },
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const delivered = await parseSinkedMessage(result.data.messageId);
    expect(delivered?.from?.value[0]?.address).toBe(address);
    expect(delivered?.subject).toBe("Synthetic report");
    expect(delivered?.attachments).toContainEqual(expect.objectContaining(testAttachment));
    expect(delivered?.text).toContain("## Today");
    expect(delivered?.html).toContain("<h2>Today</h2>");
    expect(delivered?.headers.has("auto-submitted")).toBe(false);
    expect(delivered?.to).toMatchObject({
      value: [{ address: "recipient@example.org" }],
    });
    expect(result.data.toAddress).toBe("recipient@example.org");
    expect(result.data.sentFolder).toBe(MAIL_SINK_DIR);
  });

  it("sinks a threaded no-UTM reply to Reply-To and refuses a stale inbox", async () => {
    useLocalTestMailbox();
    expect(isMailSinkActive()).toBe(true);
    const input = {
      messageUid: parent.uid,
      uidValidity: parent.uidValidity,
      body: "[Article](https://unbottled.ai/story/article)",
      attachments: [testAttachment],
      tagLinks: false,
    };
    const stale = await SystemMailboxRepository.reply(
      { ...input, uidValidity: 1 },
      undefined,
      logger,
      t,
    );
    expect(stale.success).toBe(false);
    const result = await SystemMailboxRepository.reply(input, undefined, logger, t);
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const delivered = await parseSinkedMessage(result.data.messageId);
    expect(delivered?.subject).toBe(parent.subject);
    expect(delivered?.attachments).toContainEqual(expect.objectContaining(testAttachment));
    expect(delivered?.inReplyTo).toBe(parent.messageId);
    expect(delivered?.references).toEqual(["<root@example.net>", parent.messageId]);
    expect(delivered?.text).toContain(input.body);
    expect(delivered?.html).toContain('href="https://unbottled.ai/story/article"');
    expect(delivered?.html).not.toContain("utm_");
    expect(result.data.toAddress).toBe("reply@example.net");
  });

  it("reserves one reply by inbox UID when the selected message has no Message-ID", async () => {
    useLocalTestMailbox();
    const sent: Buffer[] = [];
    SystemMailboxRepository.deps.sendRaw = async (_config, message) => {
      sent.push(message.raw);
    };
    SystemMailboxRepository.deps.readMessage = async () => ({
      ...parent,
      from: "Sender <reply@example.net>",
      messageId: "",
      references: [],
    });
    const send = async () =>
      SystemMailboxRepository.reply(
        { messageUid: parent.uid, uidValidity: parent.uidValidity, body: "Fixture reply", tagLinks: false },
        undefined,
        logger,
        t,
      );
    const replies = await Promise.all([send(), send()]);
    expect(replies.filter(({ success }) => success)).toHaveLength(1);
    expect(replies.find(({ success }) => !success)).toMatchObject({
      success: false,
      errorType: { errorCode: 409 },
    });
    expect(sent).toHaveLength(1);
    const [raw] = sent;
    if (!raw) {
      return expect.unreachable("The test transport received no message");
    }
    const reply = await simpleParser(raw);
    expect(reply.to).toMatchObject({ value: [{ address: "reply@example.net" }] });
    expect(reply.subject).toBe(parent.subject);
    expect(reply.inReplyTo).toBeUndefined();
    expect(reply.references).toBeUndefined();
    expect(reply.headers.has("auto-submitted")).toBe(false);
  });

  it("names the reply condition that failed", async () => {
    useLocalTestMailbox();
    for (const { messageId, replyAddress, message, denialCode } of [
      { messageId: "malformed", replyAddress: parent.replyAddress, message: t("errors.replyInvalidMessageId"), denialCode: "mail-reply-invalid-message-id" },
      { messageId: "", replyAddress: null, message: t("errors.cannotReply"), denialCode: "mail-reply-no-address" },
      { messageId: "", replyAddress: address, message: t("errors.replySelfAddress"), denialCode: "mail-reply-self-address" },
    ]) {
      SystemMailboxRepository.deps.readMessage = async () => ({ ...parent, messageId, replyAddress });
      const result = await SystemMailboxRepository.reply(
        { messageUid: parent.uid, uidValidity: parent.uidValidity, body: "Fixture reply", tagLinks: false },
        undefined,
        logger,
        t,
      );
      expect(result).toMatchObject({ success: false, message });
      expect(httpFailureSource(result)).toMatchObject({ denialCode });
    }
  });

  it("refuses a legacy reply from the mailbox store even after delivery tracking updates it", async () => {
    useLocalTestMailbox();
    const messageId = `<${randomUUID()}@example.net>`;
    const priorSubject = "Original answer";
    const previousDate = new Date(now.getTime() - 60000);
    await db.insert(emails).values({
      subject: priorSubject,
      recipientEmail: "reply@example.net",
      senderEmail: address,
      inReplyTo: messageId,
      type: MessageType.SYSTEM,
      status: MessageStatus.DELIVERED,
      sentAt: previousDate,
    });
    try {
      SystemMailboxRepository.deps.readMessage = async () => ({ ...parent, messageId });
      const result = await SystemMailboxRepository.reply(
        { messageUid: parent.uid, uidValidity: parent.uidValidity, body: "A duplicate", tagLinks: false },
        undefined,
        logger,
        t,
      );
      expect(result).toMatchObject({
        success: false,
        expected: true,
        message: t("errors.replyAlreadySent", { subject: priorSubject, time: previousDate.toISOString() }),
        errorType: { errorCode: 409 },
      });
      expect(httpFailureSource(result)).toEqual({
        stage: "handler-result",
        denialCode: "mail-reply-already-sent",
        evidence: { source: "sent-record" },
      });
    } finally {
      await db.delete(emails).where(eq(emails.inReplyTo, messageId));
    }
  });

  it("only treats a confirmed prior reply as expected", async () => {
    const id = randomUUID();
    const previous = { subject: "Original answer", date: now };
    const confirmed = await reserveReply(
      { id, previous },
      null,
      "A second answer",
      now,
      {},
      logger,
      t,
    );
    expect(confirmed).toMatchObject({
      success: false,
      expected: true,
      errorType: { errorCode: 409 },
    });
    expect(httpFailureSource(confirmed)?.evidence).toEqual({ source: "ticket-history" });

    await db.insert(systemMailboxReplyReservations).values({
      parentId: id,
      ...previous,
    });
    try {
      const unconfirmed = await reserveReply(
        { id },
        null,
        "A second answer",
        now,
        {},
        logger,
        t,
      );
      expect(unconfirmed).toMatchObject({ success: false, errorType: { errorCode: 409 } });
      expect(unconfirmed).not.toHaveProperty("expected");
      expect(httpFailureSource(unconfirmed)?.denialCode).toBe("mail-reply-delivery-unconfirmed");
    } finally {
      await db
        .delete(systemMailboxReplyReservations)
        .where(eq(systemMailboxReplyReservations.parentId, id));
    }
  });

  it("allows only one concurrent reply and requires a reason to answer again", async () => {
    useLocalTestMailbox();
    const sent: string[] = [];
    SystemMailboxRepository.deps.sendRaw = async (_config, message) => {
      sent.push(message.subject);
    };
    const input = {
      messageUid: parent.uid,
      uidValidity: parent.uidValidity,
      body: "Here is the answer.",
      tagLinks: false,
    };
    const messageId = `<${randomUUID()}@example.net>`;
    SystemMailboxRepository.deps.readMessage = async () => ({ ...parent, messageId });
    const [uidReply, headerReply] = await Promise.all([
      SystemMailboxRepository.reply(input, undefined, logger, t),
      SystemMailboxRepository.sendMarkdown(
        { ...input, subject: "From mail-send", to: "reply@example.net", reply: buildReplyHeaders(messageId, []) },
        undefined,
        logger,
        t,
      ),
    ]);
    expect([uidReply, headerReply].filter((result) => result.success)).toHaveLength(1);
    expect(sent).toHaveLength(1);
    const duplicate = await SystemMailboxRepository.reply(input, undefined, logger, t);
    expect(duplicate).toMatchObject({
      success: false,
      message: t("errors.replyAlreadySent", { subject: sent[0] ?? "", time: now.toISOString() }),
      errorType: { errorCode: 409 },
    });
    const missingReason = await SystemMailboxRepository.reply(
      { ...input, allowSecondReply: true, secondReplyReason: " " }, undefined, logger, t,
    );
    expect(missingReason).toMatchObject({ success: false, message: t("errors.secondReplyReasonRequired") });
    expect(httpFailureSource(missingReason)?.denialCode).toBe(
      "mail-second-reply-reason-missing",
    );
    expect(sent).toHaveLength(1);
    const override = await SystemMailboxRepository.reply(
      { ...input, allowSecondReply: true, secondReplyReason: "Correcting my earlier answer" }, undefined, logger, t,
    );
    expect(override.success).toBe(true);
    expect(sent).toHaveLength(2);
  });

  it("blocks shared and CRM opt-outs, including when either lookup is unavailable", async () => {
    useLocalTestMailbox();
    const deps = SystemMailboxRepository.deps;
    SystemMailboxRepository.deps = {
      ...deps,
      isSharedSuppressed: (email): Promise<boolean | null> =>
        Promise.resolve(email === "hi@a.blocked.example"),
      hasOutreachOptOut: (email): Promise<boolean> => Promise.resolve(email === "crm@example.net"),
      sendRaw: (): Promise<void> => Promise.reject(new Error("Send must not be called")),
    };
    for (const to of ["hi@a.blocked.example", "crm@example.net"]) {
      const result = await SystemMailboxRepository.sendMarkdown(
        { to, subject: "Test", body: "Test", tagLinks: false },
        undefined,
        logger,
        t,
      );
      expect(result.success ? "" : result.message).toBe(t("errors.suppressedRecipient"));
    }
    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      isSharedSuppressed: (): Promise<boolean | null> => Promise.resolve(null),
    };
    const crmOptOut = await SystemMailboxRepository.sendMarkdown(
      { to: "crm@example.net", subject: "Test", body: "Test", tagLinks: false },
      undefined,
      logger,
      t,
    );
    expect(crmOptOut.success ? "" : crmOptOut.message).toBe(t("errors.suppressedRecipient"));
    const unavailable = await SystemMailboxRepository.sendMarkdown(
      {
        to: "recipient@example.org",
        subject: "Test",
        body: "Test",
        tagLinks: false,
      },
      undefined,
      logger,
      t,
    );
    expect(unavailable.success ? "" : unavailable.message).toBe(t("errors.suppressionUnavailable"));

    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      isSharedSuppressed: (): Promise<boolean | null> => Promise.resolve(true),
      hasOutreachOptOut: (): Promise<boolean> => Promise.reject(new Error("Synthetic outage")),
    };
    const blockedReply = await SystemMailboxRepository.reply(
      {
        messageUid: parent.uid,
        uidValidity: parent.uidValidity,
        body: "Test",
        tagLinks: false,
      },
      undefined,
      logger,
      t,
    );
    expect(blockedReply.success ? "" : blockedReply.message).toBe(t("errors.suppressedRecipient"));

    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      isSharedSuppressed: (): Promise<boolean | null> =>
        Promise.reject(new Error("Synthetic outage")),
      hasOutreachOptOut: (): Promise<boolean> => Promise.resolve(true),
    };
    const optedOutReply = await SystemMailboxRepository.reply(
      {
        messageUid: parent.uid,
        uidValidity: parent.uidValidity,
        body: "Test",
        tagLinks: false,
      },
      undefined,
      logger,
      t,
    );
    expect(optedOutReply.success ? "" : optedOutReply.message).toBe(
      t("errors.suppressedRecipient"),
    );
  });

  it("returns attachment metadata from mail-read without exposing raw bytes", async () => {
    useLocalTestMailbox();
    const withAttachments: InboxMessageFull = {
      ...parent,
      attachments: [
        {
          partId: "2",
          filename: "invoice.pdf",
          mimeType: "application/pdf",
          size: 12345,
        },
        {
          partId: "3",
          filename: "receipt.png",
          mimeType: "image/png",
          size: 456,
        },
      ],
    };
    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      readMessage: (config, uid): Promise<InboxMessageFull | null> =>
        Promise.resolve(
          config.address === address && uid === parent.uid
            ? withAttachments
            : null,
        ),
    };
    const result = await SystemMailboxRepository.readMessage(
      { messageUid: parent.uid, uidValidity: parent.uidValidity },
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.attachments).toEqual(withAttachments.attachments);
  });

  it("deduplicates exact message UIDs and reports those missing from the inbox", async () => {
    useLocalTestMailbox();
    const submitted: number[][] = [];
    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      markSeen: (config, validity, uids): Promise<number[] | null> => {
        if (config.address !== address || validity !== parent.uidValidity) {
          return Promise.resolve(null);
        }
        submitted.push(uids);
        return Promise.resolve([42]);
      },
    };
    const input = {
      uidValidity: parent.uidValidity,
      messageUids: ["42", "22", "42"],
    };
    const result = await SystemMailboxRepository.markSeen(input, logger, t);
    expect(result.success && result.data).toEqual({
      markedUids: [42],
      missingUids: [22],
    });
    const stale = await SystemMailboxRepository.markSeen({ ...input, uidValidity: 5 }, logger, t);
    expect(stale.success ? "" : stale.message).toBe(t("errors.staleInbox"));
    expect(submitted).toEqual([[42, 22]]);
  });
});

it("replies to the forwarded customer with the original thread headers", async () => {
  useLocalTestMailbox();
  const originalMessageId = `<${randomUUID()}@example.net>`;
  SystemMailboxRepository.deps.readMessage = async () => ({
    ...parent,
    from: "Support <support@example.com>",
    replyAddress: "support@example.com",
    subject: "Fwd: Account question",
    forwardedFrom: "reply@example.net",
    forwarded: {
      date: now,
      subject: "Account question",
      messageId: originalMessageId,
      references: ["<ancestor@example.net>"],
    },
  });
  const result = await SystemMailboxRepository.reply(
    { messageUid: parent.uid, uidValidity: parent.uidValidity, body: "Thanks for the details.", tagLinks: false },
    undefined,
    logger,
    t,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const smtp = await parseSinkedMessage(result.data.messageId);
  expect(smtp).toMatchObject({
    to: { value: [{ address: "reply@example.net" }] },
    subject: "Re: Account question",
    inReplyTo: originalMessageId,
    references: ["<ancestor@example.net>", originalMessageId],
  });
});

it("reports an unresolved forward without exposing its wrapper headers", async () => {
  useLocalTestMailbox();
  SystemMailboxRepository.deps.readMessage = async () => ({
    ...parent,
    unresolvedForward: true,
  });
  const result = await SystemMailboxRepository.reply(
    { messageUid: parent.uid, uidValidity: parent.uidValidity, body: "Fixture", tagLinks: false },
    undefined,
    logger,
    t,
  );
  expect(result).toMatchObject({
    success: false,
    message: t("errors.replyOriginalUnresolved"),
  });
  expect(httpFailureSource(result)).toEqual({
    stage: "handler-result",
    denialCode: "mail-reply-unresolved-forward",
    evidence: {
      forwarded: false,
      unresolvedForward: true,
      messageIdPresent: true,
      referenceCount: parent.references.length,
      originalLookup: "not-needed",
    },
  });
});
